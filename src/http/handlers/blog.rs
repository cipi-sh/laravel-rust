use laravel::inertia::{self, Page, props};

use crate::models::Post;

pub async fn index() -> laravel::Result<Page> {
    let posts = Post::query()
        .filter(Post::is_published())
        .order_by(Post::published_at.desc())
        .order_by(Post::id.desc())
        .paginate(9)
        .await?;

    Ok(inertia::render("blog/index", props! { posts }))
}

pub async fn show(post: Post) -> laravel::Result<Page> {
    laravel::abort_if(post.published_at.is_none(), 404)?;

    Ok(inertia::render("blog/show", props! { post }))
}
