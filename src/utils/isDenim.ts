type WithCollections = {
  collections?: { edges: { node: { title: string } }[] };
};

export const MADE_TO_ORDER_NOTE = 'Made to order. Arrives in about 2 weeks.';

/** Denim is made to order, so it carries its own delivery note. */
export const isDenim = (product?: WithCollections | null): boolean =>
  product?.collections?.edges?.some(({ node }) => node.title === 'denims') ?? false;
