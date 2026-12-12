use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::admin::posts;
use crate::http::handlers::{blog, sessions};

pub fn routes(route: &mut Router) {
    route.get("/", blog::index);
    route.get("/posts/{post:slug}", blog::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", sessions::create);
        route.post("/login", sessions::store);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", sessions::destroy);

        route.get("/admin", async || Redirect::to("/admin/posts"));
        route.get("/admin/posts", posts::index);
        route.get("/admin/posts/create", posts::create);
        route.post("/admin/posts", posts::store);
        route.get("/admin/posts/{post}/edit", posts::edit);
        route.put("/admin/posts/{post}", posts::update);
        route.delete("/admin/posts/{post}", posts::destroy);
    });

    route.fallback(async || laravel::abort(404));
}
