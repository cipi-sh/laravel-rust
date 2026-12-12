use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde_json::json;

use crate::models::{Post, User};

#[laravel::input(fills = Post)]
#[validate(authenticated)]
pub struct PostForm {
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(max_length(300))]
    pub excerpt: Option<String>,
    #[validate(required)]
    pub body: String,
    #[fill(skip)]
    #[serde(default)]
    pub published: bool,
}

#[laravel::auth::page(home)]
pub async fn index() -> laravel::Result<Page> {
    let posts = Post::query()
        .order_by(Post::created_at.desc())
        .order_by(Post::id.desc())
        .paginate(10)
        .await?;

    let stats = json!({
        "total": Post::query().count().await?,
        "published": Post::query().filter(Post::is_published()).count().await?,
        "drafts": Post::query().filter(Post::is_draft()).count().await?,
    });

    Ok(inertia::render("admin/posts/index", props! { posts, stats }))
}

pub async fn create() -> Page {
    inertia::render("admin/posts/create", ())
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<PostForm>,
) -> laravel::Result<Redirect> {
    let slug = Post::unique_slug(&input.title).await?;
    let published_at = input.published.then(|| laravel::now().timestamp());

    create!(Post {
        user: &user,
        slug,
        published_at,
        ..input
    })
    .await?;

    Ok(Redirect::to("/admin/posts").with("status", "Post created."))
}

pub async fn edit(post: Post) -> Page {
    inertia::render("admin/posts/edit", props! { post })
}

pub async fn update(mut post: Post, Valid(input): Valid<PostForm>) -> laravel::Result<Redirect> {
    let published_at = match (input.published, post.published_at) {
        (true, Some(at)) => Some(at),
        (true, None) => Some(laravel::now().timestamp()),
        (false, _) => None,
    };

    update!(post { published_at, ..input }).await?;

    Ok(Redirect::to("/admin/posts").with("status", "Post saved."))
}

pub async fn destroy(post: Post) -> laravel::Result<Redirect> {
    post.delete().await?;

    Ok(Redirect::to("/admin/posts").with("status", "Post deleted."))
}
