using System.Linq;
using System;
using System.Collections.Generic;
using System.Text;

namespace AppGlückspot.Core
{
    public class PasswortRegeln
    {
        public string PasswordValidation(string password)
        {
            if (password.Length < 8)
                return "Das Passwort muss mindestens 8 Zeichen lang sein";

            if (!password.Any(char.IsUpper))
                return "Das Passwort muss mindestens einen Großbuchstaben enthalten";

            if (!password.Any(char.IsLower))
                return "Das Passwort muss mindestens einen Kleinbuchstaben enthalten";

            if (!password.Any(char.IsDigit))
                return "Das Passwort muss mindestens einen Zahl enthalten";

            if (!password.Any(c => !char.IsLetterOrDigit(c)))
                return "Das Passwort muss mindestens ein Sonderzeichen enthalten";

            return null;
        }
    }
}
