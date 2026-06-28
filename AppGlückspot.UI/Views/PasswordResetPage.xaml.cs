using AppGlueckspot.Core;
using AppGlueckspot.Data;
using AppGlückspot.Core;
using System.Windows;
using System.Windows.Controls;

namespace AppGlueckspot.UI.Views
{
    public partial class PasswordResetPage : UserControl
    {
        private string _resetCode = "";

        public PasswordResetPage()
        {
            InitializeComponent();
        }

        private void GenerateCode_Click(object sender, RoutedEventArgs e)
        {
            var email = TxtEmail.Text?.Trim();
            if (string.IsNullOrWhiteSpace(email))
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Email erforderlich!";
                return;
            }

            var service = new UserService();
            _resetCode = service.GenerateResetCode(email) ?? "";

            if (string.IsNullOrEmpty(_resetCode))
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Email nicht gefunden!";
                return;
            }

            TxtStatus.Foreground = System.Windows.Media.Brushes.LimeGreen;
            TxtStatus.Text = $"Code: {_resetCode}";

            Step1Title.Visibility = Visibility.Collapsed;
            TxtEmail.Visibility = Visibility.Collapsed;
            Dispatcher.Invoke(() =>
            {
                Button btn = (Button)sender;
                btn.Visibility = Visibility.Collapsed;
            });

            Step2Title.Visibility = Visibility.Visible;
            TxtCode.Visibility = Visibility.Visible;
            Step3Title.Visibility = Visibility.Visible;
            TxtNewPassword.Visibility = Visibility.Visible;
            TxtConfirmPassword.Visibility = Visibility.Visible;
            BtnReset.Visibility = Visibility.Visible;
        }

        private void ResetPassword_Click(object sender, RoutedEventArgs e)
        {
            var code = TxtCode.Text?.Trim();
            var password = TxtNewPassword.Password?.Trim();
            var confirm = TxtConfirmPassword.Password?.Trim();
            var email = TxtEmail.Text?.Trim();

            if (string.IsNullOrWhiteSpace(code))
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Code erforderlich!";
                return;
            }

            if (password != confirm)
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Passwörter stimmen nicht überein!";
                return;
            }

            var regeln = new PasswortRegeln();
            var validation = regeln.PasswordValidation(password);
            if (validation != null)
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = validation;
                return;
            }

            var service = new UserService();
            bool success = service.ResetPassword(email, code, password);

            if (success)
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.LimeGreen;
                TxtStatus.Text = "Passwort erfolgreich zurückgesetzt! Melde dich an.";
                BackToLogin_Click(null, null);
            }
            else
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Code ungültig oder abgelaufen!";
            }
        }

        private void BackToLogin_Click(object sender, RoutedEventArgs e)
        {
            var mainWindow = (MainWindow)Window.GetWindow(this);
            mainWindow.MainContent.Content = new LoginPage();
        }
    }
}
