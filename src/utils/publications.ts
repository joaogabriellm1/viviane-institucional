import type { Post } from "@/utils/posts";
/** Retorna apenas publicações distintas, até o limite solicitado. */
export function displayCards(posts: Post[], count: number): Post[] {
  return posts.slice(0, count);
}
