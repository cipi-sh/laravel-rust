use laravel::db::seeder;
use laravel::model::create;
use laravel::prelude::*;
use serde::Deserialize;

use crate::models::{Post, User};

pub const DEMO_EMAIL: &str = "demo@cipi.sh";
pub const DEMO_PASSWORD: &str = "Demo[123]@_CiPi!!!";

#[derive(Deserialize)]
struct DemoPost {
    title: String,
    slug: String,
    excerpt: String,
    body: String,
    published: bool,
    days_ago: i64,
}

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let user = User::first_or_create(
        User::email.eq(DEMO_EMAIL),
        create!(User {
            name: "Cipi Demo",
            password: DEMO_PASSWORD,
            email_verified_at: laravel::now(),
            ..
        }),
    )
    .await?;

    let posts: Vec<DemoPost> = serde_json::from_str(include_str!("../data/posts.json"))?;

    for post in posts {
        let published_at = post
            .published
            .then(|| laravel::now().minus(post.days_ago.days()).timestamp());

        Post::update_or_create(
            Post::slug.eq(&post.slug),
            create!(Post {
                user: &user,
                title: post.title,
                excerpt: post.excerpt,
                body: post.body,
                published_at,
                ..
            }),
        )
        .await?;
    }

    Ok(())
}
