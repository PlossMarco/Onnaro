using AppGlueckspot.Core;
using AppGlueckspot.Data;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.IO;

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
            var service = new UserService();
            var user = service.Login(TxtName.Text, TxtPassword.Password);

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
                TxtStatus.Text = "Name oder Passwort falsch!";
            }
        }
        private void Password_KeyDown(object sender, KeyEventArgs e)
        {
            bool befüllt = !string.IsNullOrWhiteSpace(TxtName.Text) && !string.IsNullOrWhiteSpace(TxtPassword.Password);
            if (e.Key == Key.Enter && befüllt)
            {
                Login_Click(sender, e);
            }
        }

        private void Register_Click(object sender, RoutedEventArgs e)
        {
            if (string.IsNullOrWhiteSpace(TxtName.Text) || TxtPassword.Password.Length < 3)
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Name darf nicht leer sein, Passwort mind. 3 Zeichen.";
                ShakeControl(TxtStatus);
                return;
            }

            var service = new UserService();
            bool erfolg = service.Register(TxtName.Text, TxtPassword.Password);

            if (erfolg)
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.LimeGreen;
                TxtStatus.Text = "Registrierung erfolgreich! Jetzt einloggen.";
            }
            else
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Name bereits vergeben!";
                ShakeControl(TxtStatus);
            }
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