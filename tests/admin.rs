use app::models::{Post, User};
use app::seeders::{self, DEMO_EMAIL, DEMO_PASSWORD};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_sent_to_the_login_page(app: Application) {
    app.get("/admin/posts").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn the_demo_account_can_sign_in(app: Application) -> laravel::Result<()> {
    app.seed(seeders::database).await;

    app.post("/login")
        .form([("email", DEMO_EMAIL), ("password", DEMO_PASSWORD)])
        .await
        .assert_redirect_to("/admin/posts")
        .assert_authenticated();

    Ok(())
}

#[laravel::test]
async fn a_wrong_password_is_rejected(app: Application) -> laravel::Result<()> {
    app.seed(seeders::database).await;

    app.post("/login")
        .from("/login")
        .form([("email", DEMO_EMAIL), ("password", "nope")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn the_dashboard_counts_posts(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    create!(Post::factory() {}).await?;
    create!(Post::factory().draft() {}).await?;

    app.get("/admin/posts")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("admin/posts/index")
        .equals("stats.total", 2)
        .equals("stats.published", 1)
        .equals("stats.drafts", 1);

    Ok(())
}

#[laravel::test]
async fn a_post_can_be_created(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/admin/posts")
        .acting_as(&user)
        .json(json!({ "title": "Hello Rust", "excerpt": null, "body": "Body.", "published": true }))
        .await
        .assert_redirect_to("/admin/posts");

    let post = Post::first_where(Post::slug.eq("hello-rust"))
        .await?
        .expect("the post exists");
    assert_eq!(post.user_id, user.id);
    assert!(post.published_at.is_some());

    Ok(())
}

#[laravel::test]
async fn slugs_stay_unique(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    create!(Post::factory() { slug: "same-title" }).await?;

    app.post("/admin/posts")
        .acting_as(&user)
        .json(json!({ "title": "Same title", "body": "Body.", "published": false }))
        .await
        .assert_redirect_to("/admin/posts");

    assert!(Post::query().filter(Post::slug.eq("same-title-2")).exists().await?);

    Ok(())
}

#[laravel::test]
async fn a_post_needs_a_title_and_a_body(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/admin/posts")
        .acting_as(&user)
        .from("/admin/posts/create")
        .form([("title", ""), ("body", "")])
        .await
        .assert_redirect_back_with_errors(&["title", "body"]);

    Ok(())
}

#[laravel::test]
async fn unpublishing_turns_a_post_into_a_draft(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let post = create!(Post::factory() {}).await?;

    app.put(format!("/admin/posts/{}", post.id))
        .acting_as(&user)
        .json(json!({ "title": "Renamed", "body": "New body.", "published": false }))
        .await
        .assert_redirect_to("/admin/posts");

    let post = Post::find(post.id).await?.expect("the post exists");
    assert_eq!(post.title, "Renamed");
    assert!(post.published_at.is_none());

    Ok(())
}

#[laravel::test]
async fn a_post_can_be_deleted(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let post = create!(Post::factory() {}).await?;

    app.delete(format!("/admin/posts/{}", post.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/admin/posts");

    assert!(Post::find(post.id).await?.is_none());

    Ok(())
}
