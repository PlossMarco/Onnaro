using AppGlueckspot.Core;
using AppGlueckspot.Data;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.IO;
using AppGlückspot.Core;

namespace AppGlueckspot.UI.Views
{
    public partial class LoginPage : UserControl
    {
        public LoginPage()
        {
            InitializeComponent();
        }

        private void Login_Click(object sender, RoutedEventArgs e)
        {
            var password = TxtPassword.Visibility == Visibility.Visible
                ? TxtPassword.Password
                : ReadablePassword.Text;

            var service = new UserService();
            var user = service.LoginByNameOrEmail(TxtNameOrEmail.Text, password);

            if (user != null)
            {
                AppState.CurrentUser = user;
                var userId = user.Id.ToString();
                File.WriteAllText("session.txt", userId);
                var mainWindow = (MainWindow)Window.GetWindow(this);
                mainWindow.LoginSuccessful();
            }
            else
            {
                TxtStatus.Text = "Benutzername/Email oder Passwort falsch!";
            }
        }

        private void Password_KeyDown(object sender, KeyEventArgs e)
        {
            var password = TxtPassword.Visibility == Visibility.Visible
                ? TxtPassword.Password
                : ReadablePassword.Text;
            bool befüllt = !string.IsNullOrWhiteSpace(TxtNameOrEmail.Text) && !string.IsNullOrWhiteSpace(password);
            if (e.Key == Key.Enter && befüllt)
            {
                Login_Click(sender, e);
            }
        }

        private void TogglePassword_Click(object sender, RoutedEventArgs e)
        {
            if (TxtPassword.Visibility == Visibility.Visible)
            {
                ReadablePassword.Text = TxtPassword.Password;
                TxtPassword.Visibility = Visibility.Collapsed;
                ReadablePassword.Visibility = Visibility.Visible;
            }
            else
            {
                TxtPassword.Password = ReadablePassword.Text;
                TxtPassword.Visibility = Visibility.Visible;
                ReadablePassword.Visibility = Visibility.Collapsed;
            }
        }

        private void ShowRegister_Click(object sender, RoutedEventArgs e)
        {
            LoginPanel.Visibility = Visibility.Collapsed;
            LoginButtonPanel.Visibility = Visibility.Collapsed;
            ForgotPasswordBtn.Visibility = Visibility.Collapsed;

            RegisterPanel.Visibility = Visibility.Visible;
            RegisterButtonPanel.Visibility = Visibility.Visible;

            TxtStatus.Text = "";
        }

        private void ShowLogin_Click(object sender, RoutedEventArgs e)
        {
            RegisterPanel.Visibility = Visibility.Collapsed;
            RegisterButtonPanel.Visibility = Visibility.Collapsed;

            LoginPanel.Visibility = Visibility.Visible;
            LoginButtonPanel.Visibility = Visibility.Visible;
            ForgotPasswordBtn.Visibility = Visibility.Visible;

            TxtStatus.Text = "";
            TxtRegisterName.Text = "";
            TxtRegisterEmail.Text = "";
        }

        private void Register_Click(object sender, RoutedEventArgs e)
        {
            var password = TxtPassword.Visibility == Visibility.Visible
                ? TxtPassword.Password
                : ReadablePassword.Text;

            if (string.IsNullOrWhiteSpace(TxtRegisterName.Text))
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Benutzername erforderlich!";
                ShakeControl(TxtStatus);
                return;
            }

            if (string.IsNullOrWhiteSpace(TxtRegisterEmail.Text))
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Email erforderlich!";
                ShakeControl(TxtStatus);
                return;
            }

            if (!TxtRegisterEmail.Text.Contains("@"))
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Gültige Email erforderlich!";
                ShakeControl(TxtStatus);
                return;
            }

            var regeln = new PasswortRegeln();
            var valid = regeln.PasswordValidation(password);
            if (valid != null)
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = valid;
                ShakeControl(TxtStatus);
                return;
            }

            var service = new UserService();
            bool erfolg = service.Register(TxtRegisterName.Text, TxtRegisterEmail.Text, password);

            if (erfolg)
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.LimeGreen;
                TxtStatus.Text = "Registrierung erfolgreich! Jetzt einloggen.";
                var user = service.LoginByNameOrEmail(TxtRegisterName.Text, password);
                AppState.CurrentUser = user;
                var userId = user.Id.ToString();
                File.WriteAllText("session.txt", userId);
                var mainWindow = (MainWindow)Window.GetWindow(this);
                mainWindow.LoginSuccessful();
            }
            else
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Benutzername oder Email bereits vergeben!";
                ShakeControl(TxtStatus);
            }
        }

        private void ForgotPassword_Click(object sender, RoutedEventArgs e)
        {
            var passwordReset = new PasswordResetPage();
            var mainWindow = (MainWindow)Window.GetWindow(this);
            mainWindow.MainContent.Content = passwordReset;
        }

        private void ShakeControl(FrameworkElement element)
        {
            var animation = new System.Windows.Media.Animation.DoubleAnimation
            {
                From = -10,
                To = 10,
                Duration = TimeSpan.FromMilliseconds(50),
                AutoReverse = true,
                RepeatBehavior = new System.Windows.Media.Animation.RepeatBehavior(3)
            };
            var transform = new System.Windows.Media.TranslateTransform();
            element.RenderTransform = transform;
            transform.BeginAnimation(System.Windows.Media.TranslateTransform.XProperty, animation);
        }
    }
}
