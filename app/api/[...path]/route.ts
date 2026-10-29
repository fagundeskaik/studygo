import { getDatabase } from "@/lib/db";
import { StudyStore } from "@/lib/store";
import { handleApi } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ path: string[] }> };
async function handler(request: Request, context: Context) {
  const { path } = await context.params;
  return handleApi(request, path, new StudyStore(getDatabase()));
}
export { handler as GET, handler as POST };
