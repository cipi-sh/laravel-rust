use app::models::Post;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_home_page_lists_published_posts(app: Application) -> laravel::Result<()> {
    create!(Post::factory() { title: "Live post" }).await?;
    create!(Post::factory().draft() { title: "Hidden draft" }).await?;

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("blog/index")
        .equals("posts.total", 1)
        .equals("posts.data.0.title", "Live post");

    Ok(())
}

#[laravel::test]
async fn a_published_post_has_its_own_page(app: Application) -> laravel::Result<()> {
    let post = create!(Post::factory() { slug: "hello-world" }).await?;

    app.get("/posts/hello-world")
        .await
        .assert_ok()
        .assert_inertia()
        .component("blog/show")
        .equals("post.id", post.id);

    Ok(())
}

#[laravel::test]
async fn drafts_are_not_public(app: Application) -> laravel::Result<()> {
    create!(Post::factory().draft() { slug: "secret" }).await?;

    app.get("/posts/secret").await.assert_not_found();

    Ok(())
}

#[laravel::test]
async fn every_page_says_which_stack_serves_it(app: Application) {
    app.get("/").await.assert_inertia().equals("stack.name", "Laravel Rust");
}
