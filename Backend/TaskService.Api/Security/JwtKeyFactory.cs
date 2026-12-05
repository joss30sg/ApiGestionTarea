using Microsoft.IdentityModel.Tokens;

namespace TaskService.Api.Security;

internal static class JwtKeyFactory
{
    public static SymmetricSecurityKey Create(IConfiguration configuration)
    {
        var jwtKey = configuration["Jwt:Key"]
            ?? throw new InvalidOperationException("CRÍTICO: la clave de configuración Jwt:Key no está configurada. Si usa variables de entorno, defina Jwt__Key (equivalente de Jwt:Key) con una clave Base64 segura de al menos 32 bytes.");

        byte[] keyBytes;
        try
        {
            keyBytes = Convert.FromBase64String(jwtKey);
        }
        catch (FormatException)
        {
            throw new InvalidOperationException("Jwt:Key debe estar codificada en Base64 y representar una clave aleatoria segura.");
        }

        if (keyBytes.Length < 32)
            throw new InvalidOperationException("Jwt:Key debe decodificar a una clave de al menos 32 bytes.");

        return new SymmetricSecurityKey(keyBytes);
    }
}