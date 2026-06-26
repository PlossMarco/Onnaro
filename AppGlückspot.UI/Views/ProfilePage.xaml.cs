using AppGlückspot.Core;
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
            var password = TxtNewPassword.Visibility == Visibility.Visible
                ? TxtNewPassword.Password
                : ReadablePassword.Text;

            var confirm = TxtConfirmPassword.Visibility == Visibility.Visible
                ? TxtConfirmPassword.Password
                : ReadableConfirm.Text;

            var old = TxtConfirmOldPassword.Visibility == Visibility.Visible
                ? TxtConfirmOldPassword.Password
                : ReadableConfirmOld.Text;

            var service = new UserService();
            var rightPassword = service.Login(AppState.CurrentUser.Name, old);


            if (rightPassword == null)
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Du musst dein altes Passwort eingeben!";
                return;
            }

            if (password == old)
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Du kannst nicht dein altes Passwort, als dein neues festlegen!";
                return;
            }

            var regeln = new PasswortRegeln();
            var valid = regeln.PasswordValidation(password);
            if (valid != null)
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = valid;
                return;
            }

            if (password != confirm)
            {
                TxtStatus.Foreground = System.Windows.Media.Brushes.Tomato;
                TxtStatus.Text = "Die eingegebenen Passwörter müssen übereinstimmen!";
                return;
            }

            else
            {
                service.ChangePassword(AppState.CurrentUser.Id, password);
                TxtStatus.Foreground = System.Windows.Media.Brushes.LimeGreen;
                TxtStatus.Text = "Passwort geändert!";
            }
        }
        private void ToggleOldPassword_Click(object sender, RoutedEventArgs e)
        {
            if (TxtConfirmOldPassword.Visibility == Visibility.Visible)
            {
                ReadableConfirmOld.Text = TxtConfirmOldPassword.Password;
                TxtConfirmOldPassword.Visibility = Visibility.Collapsed;
                ReadableConfirmOld.Visibility = Visibility.Visible;
            }
            else
            {
                TxtConfirmOldPassword.Password = ReadableConfirmOld.Text;
                TxtConfirmOldPassword.Visibility = Visibility.Visible;
                ReadableConfirmOld.Visibility = Visibility.Collapsed;
            }
        }

        private void TogglePassword_Click(object sender, RoutedEventArgs e)
        {
            if (TxtNewPassword.Visibility == Visibility.Visible)
            {
                ReadablePassword.Text = TxtNewPassword.Password;
                TxtNewPassword.Visibility = Visibility.Collapsed;
                ReadablePassword.Visibility = Visibility.Visible;

                ReadableConfirm.Text = TxtConfirmPassword.Password;
                TxtConfirmPassword.Visibility = Visibility.Collapsed;
                ReadableConfirm.Visibility = Visibility.Visible;
            }
            else
            {
                TxtNewPassword.Password = ReadablePassword.Text;
                TxtNewPassword.Visibility = Visibility.Visible;
                ReadablePassword.Visibility = Visibility.Collapsed;

                TxtConfirmPassword.Password = ReadableConfirm.Text;
                TxtConfirmPassword.Visibility = Visibility.Visible;
                ReadableConfirm.Visibility = Visibility.Collapsed;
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
