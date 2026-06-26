using AppGlueckspot.Core;
using AppGlueckspot.Data;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;
using System.Windows.Documents;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Navigation;
using System.Windows.Shapes;
using System.Xml.Linq;

namespace AppGlueckspot.UI.Views
{
    /// <summary>
    /// Interaktionslogik für ProfilePage.xaml
    /// </summary>
    public partial class ProfilePage : UserControl
    {
        public ProfilePage()
        {
            InitializeComponent();
            if (AppState.CurrentUser != null)
            {
                TxtUsername.Text = AppState.CurrentUser.Name;
            }
        }

        public void Logout_Click(object sender, RoutedEventArgs e)
        {
            File.Delete("session.txt");
            var mainWindow = (MainWindow)Window.GetWindow(this);
            mainWindow.NavBar.Visibility = Visibility.Collapsed;
            AppState.CurrentUser = null;
            mainWindow.MainContent.Content = new LoginPage();
        }
        public void ChangePassword_Click(object sender, RoutedEventArgs e)
        {
            var service = new UserService();
            service.ChangePassword(AppState.CurrentUser.Id, TxtNewPassword.Password);
            TxtStatus.Foreground = System.Windows.Media.Brushes.LimeGreen;
            TxtStatus.Text = "Passwort geändert!";
        }

        private void TogglePassword_Click(object sender, RoutedEventArgs e)
        {
            if (TxtNewPassword.Visibility == Visibility.Visible)
            {
                ReadablePassword.Text = TxtNewPassword.Password;
                TxtNewPassword.Visibility = Visibility.Collapsed;
                ReadablePassword.Visibility = Visibility.Visible;
            }
            else
            {
                TxtNewPassword.Password = ReadablePassword.Text;
                TxtNewPassword.Visibility = Visibility.Visible;
                ReadablePassword.Visibility = Visibility.Collapsed;
            }
        }

        private void Password_KeyDown(object sender, KeyEventArgs e)
        {
            bool befüllt = !string.IsNullOrWhiteSpace(TxtNewPassword.Password);
            if (e.Key == Key.Enter && befüllt)
            {
                ChangePassword_Click(sender, e);
            }
        }
    }
}
