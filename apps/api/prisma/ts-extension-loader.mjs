// Prisma 7 generates plain-TypeScript client sources whose internal relative
// imports use the TS "nodenext" convention (".js" specifier pointing at a
// sibling ".ts" file). Node's native TS support strips types but does not
// replicate that resolution rule, so ".js" specifiers 404 unless we retry
// them as ".ts" here.
export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    if (error.code === 'ERR_MODULE_NOT_FOUND' && specifier.endsWith('.js')) {
      return nextResolve(specifier.replace(/\.js$/, '.ts'), context);
    }
    throw error;
  }
}
