const HTMLVerificationEmail = (code) => {
  return `
    <div style="font-family: Arial, sans-serif; text-align: center; background-color: #f4f4f9; padding: 20px; border: 1px solid #ddd; border-radius: 10px; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50; font-size: 24px; margin-bottom: 20px;">Verificación de Correo Electrónico</h1>
      <p style="font-size: 16px; color: #555; line-height: 1.5;">
        Gracias por registrarte en el Instituto Técnico Ricaldone. Usa el siguiente código para verificar tu correo electrónico:
      </p>
      <div style="display: inline-block; padding: 10px 20px; margin: 20px 0; font-size: 28px; font-weight: bold; color: #fff; background-color: #3498db; border-radius: 5px; letter-spacing: 8px;">
        ${code}
      </div>
      <p style="font-size: 14px; color: #777; line-height: 1.5;">
        Este código es válido por los próximos <strong>15 minutos</strong>. Si no solicitaste este correo, puedes ignorarlo.
      </p>
      <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
      <footer style="font-size: 12px; color: #aaa;">
        Si necesitas ayuda, contáctanos en 
        <a href="mailto:soporte@ricaldone.edu.sv" style="color: #3498db; text-decoration: none;">soporte@ricaldone.edu.sv</a>.
      </footer>
    </div>
  `;
};

export default HTMLVerificationEmail;
