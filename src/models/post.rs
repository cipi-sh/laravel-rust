use laravel::db::Condition;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Post {
    pub id: u64,
    pub user_id: u64,
    pub title: String,
    pub slug: String,
    pub excerpt: Option<String>,
    pub body: String,
    pub published_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

impl Post {
    pub fn is_published() -> Condition {
        Post::published_at.is_not_null()
    }

    pub fn is_draft() -> Condition {
        Post::published_at.is_null()
    }

    pub async fn unique_slug(title: &str) -> laravel::Result<String> {
        let base = match title.ascii().slug() {
            slug if slug.is_empty() => "post".to_string(),
            slug => slug,
        };

        let mut slug = base.clone();
        let mut suffix = 2;

        while Post::query().filter(Post::slug.eq(&slug)).exists().await? {
            slug = format!("{base}-{suffix}");
            suffix += 1;
        }

        Ok(slug)
    }
}

#[factory(Post)]
pub struct PostFactory;

impl PostFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Post> {
        create!(Post {
            user: User::factory(),
            title: fake.sentence(),
            slug: fake.unique().slug(),
            excerpt: fake.sentence(),
            body: fake.paragraphs(3),
            published_at: laravel::now(),
        })
    }

    pub fn draft(self) -> Self {
        self.state(|post, _| post.published_at(None::<Timestamp>))
    }
}
