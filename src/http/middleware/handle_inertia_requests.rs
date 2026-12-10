use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::User;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;

        Ok(props! {
            name => laravel::config().app.name.clone(),
            auth => json!({
                "user": user.map(|user| json!({ "id": user.id, "name": user.name, "email": user.email })),
            }),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            stack => stack(),
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("error")
    }
}

fn stack() -> Value {
    json!({
        "name": "Laravel Rust",
        "tagline": "This edition runs on Laravel for Rust: one compiled binary, built by Cipi with cargo at every deploy and switched blue/green behind Nginx.",
        "repository": "https://github.com/cipi-sh/laravel-rust",
        "details": [
            { "label": "Framework", "value": format!("Laravel Rust {}", laravel::VERSION) },
            { "label": "Compiler", "value": env!("CIPI_BLOG_RUSTC") },
            { "label": "Server", "value": "Native binary, blue/green" },
            { "label": "Database", "value": "MariaDB" },
        ],
    })
}
