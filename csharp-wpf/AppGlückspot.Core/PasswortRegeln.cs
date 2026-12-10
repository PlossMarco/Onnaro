using System.Linq;
using System;
using System.Collections.Generic;
using System.Text;

namespace AppGlückspot.Core
{
    /// <summary>
    /// Passwort-Validierungsregeln: Erzwingt sichere Passwörter für alle Benutzer.
    ///
    /// Anforderungen (OWASP-konform):
    /// - Mindestens 8 Zeichen
    /// - Mindestens 1 Großbuchstabe (A-Z)
    /// - Mindestens 1 Kleinbuchstabe (a-z)
    /// - Mindestens 1 Ziffer (0-9)
    /// - Mindestens 1 Sonderzeichen (!@#$%^&* etc.)
    ///
    /// Wird aufgerufen bei: Registrierung, Passwort-Änderung, Password-Reset
    /// </summary>
    public class PasswortRegeln
    {
        /// <summary>
        /// Validiert ein Passwort gegen die Sicherheitsanforderungen.
        /// </summary>
        /// <param name="password">Das zu validierende Passwort</param>
        /// <returns>Fehlermeldung wenn ungültig, null wenn gültig</returns>
        public string PasswordValidation(string password)
        {
            // Regel 1: Mindestlänge
            if (password.Length < 8)
                return "Das Passwort muss mindestens 8 Zeichen lang sein";

            // Regel 2: Mindestens ein Großbuchstabe
            if (!password.Any(char.IsUpper))
                return "Das Passwort muss mindestens einen Großbuchstaben enthalten";

            // Regel 3: Mindestens ein Kleinbuchstabe
            if (!password.Any(char.IsLower))
                return "Das Passwort muss mindestens einen Kleinbuchstaben enthalten";

            // Regel 4: Mindestens eine Ziffer
            if (!password.Any(char.IsDigit))
                return "Das Passwort muss mindestens eine Zahl enthalten";

            // Regel 5: Mindestens ein Sonderzeichen
            if (!password.Any(c => !char.IsLetterOrDigit(c)))
                return "Das Passwort muss mindestens ein Sonderzeichen enthalten";

            // Alle Regeln erfüllt
            return null;
        }
    }
}
