import QRCode from "qrcode";

export async function generateQRDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 300,
    margin: 2,
    color: {
      dark: "#1E3A8A",
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "M",
  });
}
