import {revalidatePath} from 'next/cache';
import {NextResponse, type NextRequest} from 'next/server';
import {ZodError} from 'zod';
import {acceptsAdminPost, readAdmin} from '@/server/auth/session';
import {CoverValidationError, coverLimit} from '@/server/cms/media';
import {CmsInputError, saveAdminContent} from '@/server/cms/mutations';

const failure = (status: number, message: string) => NextResponse.json({message}, {status});
const submissionLimit = coverLimit + 128 * 1024;
const tooLarge = () => failure(413, 'This submission is too large. The image limit is 5 MB.');

export async function POST(request: NextRequest) {
  if (!acceptsAdminPost(request)) return failure(403, 'This request came from an untrusted origin.');
  if (!await readAdmin()) return failure(401, 'Your session expired. Sign in again.');

  const contentType = request.headers.get('content-type') ?? '';
  if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)(?:;|$)/i.test(contentType)) {
    return failure(415, 'Submit the editor form.');
  }
  const length = request.headers.get('content-length') ?? '';
  if (length && (!/^\d{1,8}$/.test(length) || Number(length) > submissionLimit)) return tooLarge();
  if (!request.body) return failure(400, 'The form is empty.');

  let form: FormData;
  let bytesRead = 0;
  try {
    const stream = request.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        bytesRead += chunk.byteLength;
        if (bytesRead > submissionLimit) controller.error(new Error('Submission limit exceeded.'));
        else controller.enqueue(chunk);
      }
    }));
    form = await new Response(stream, {headers: {'Content-Type': contentType}}).formData();
  } catch {
    if (bytesRead > submissionLimit) return tooLarge();
    return failure(400, 'The form could not be read.');
  }

  try {
    await saveAdminContent(form);
    revalidatePath('/[locale]', 'layout');
    revalidatePath('/admin', 'layout');
    return NextResponse.json({message: 'Changes saved.'});
  } catch (error) {
    if (error instanceof CmsInputError || error instanceof CoverValidationError) return failure(400, error.message);
    if (error instanceof ZodError) {
      const issue = error.issues[0];
      const label = [issue.path[0]].filter(Boolean).join('').replaceAll('_', ' ');
      const details = issue.message.includes('Invalid input') ? 'Enter a valid value.' : issue.message;
      return failure(400, label ? `${label}: ${details}` : details);
    }
    console.error('Admin content save failed.', error);
    return failure(500, 'Changes could not be saved. Please try again.');
  }
}
