use laravel::console::{Console, command};
use laravel::model::update;

use crate::models::User;

/// Set a new password for an admin user.
#[command("user:password")]
async fn user_password(
    /// The email address the user signs in with.
    email: String,
    /// The new password. Without it, the command asks for it (recommended: it stays out of the shell history).
    #[arg(long)]
    password: Option<String>,
    console: &mut Console,
) -> laravel::Result<()> {
    let Some(mut user) = User::first_where(User::email.eq(email.to_lowercase())).await? else {
        console.error(format!("No user signs in with {email}."));
        return Ok(());
    };

    let password = match password {
        Some(password) => password,
        None => console.password("New password").required(true).await?,
    };

    update!(user { password: &password }).await?;

    console.success(format!("Password of {} updated.", user.email));

    Ok(())
}
