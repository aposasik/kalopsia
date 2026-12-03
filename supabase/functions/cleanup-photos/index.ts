// @ts-nocheck -- Τρέχει σε Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code
import { createClient } from 'jsr:@supabase/supabase-js@2';

Deno.serve(async () => {
  const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, secretKeys['default']);

  const { data, error: queryError } = await admin.rpc('orphan_selfies');
  if (queryError) {
    return new Response(queryError.message, { status: 500 });
  }

  const paths = (data ?? []).map((row: { name: string }) => row.name);
  if (paths.length === 0) {
    return new Response(JSON.stringify({ deleted: 0 }), { status: 200 });
  }

  const { error } = await admin.storage.from('selfies').remove(paths); // έως 1.000
  if (!error) {
    await admin
      .from('requests')
      .update({ photo_path: null, photo_deleted_at: new Date().toISOString() })
      .in('photo_path', paths);
  }

  return new Response(JSON.stringify({ deleted: error ? 0 : paths.length }), {
    status: error ? 500 : 200,
  });
});
