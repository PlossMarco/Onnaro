using System.Windows;
using System.Windows.Controls;
using AppGlueckspot.Data;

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
                var mainWindow = (MainWindow)Window.GetWindow(this);
                mainWindow.LoginSuccessful();
            }
            else
            {
                TxtStatus.Text = "Name oder Passwort falsch!";
            }
        }

        private void Register_Click(object sender, RoutedEventArgs e)
        {
            if (string.IsNullOrWhiteSpace(TxtName.Text) || TxtPassword.Password.Length < 3)
            {
                TxtStatus.Text = "Name darf nicht leer sein, Passwort mind. 3 Zeichen.";
                return;
            }

            var service = new UserService();
            service.Register(TxtName.Text, TxtPassword.Password);
            TxtStatus.Foreground = System.Windows.Media.Brushes.LimeGreen;
            TxtStatus.Text = "Registrierung erfolgreich! Jetzt einloggen.";
        }
    }
}