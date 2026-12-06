// Email signature: table layout and inline styles only. Gmail strips SVG and <style>, and
// Outlook ignores most CSS, so the mark is a hosted PNG and fonts fall back to Helvetica/Arial.
import { C, COPY } from '../tokens.mjs';

const MARK_URL = 'https://joshuasol.com/brand/email/mark-96.png';
const font = "font-family:Geist,Helvetica,Arial,sans-serif";
const mono = "font-family:'Geist Mono',Menlo,Consolas,monospace";

export function signatureHtml() {
  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;${font};color:${C.ink}">
  <tr>
    <td style="padding:0 14px 0 0;vertical-align:top">
      <a href="${COPY.url}" style="text-decoration:none"><img src="${MARK_URL}" width="48" height="48" alt="joshuasol" style="display:block;border:0;width:48px;height:48px"></a>
    </td>
    <td style="vertical-align:top;font-size:13px;line-height:19px">
      <div style="font-size:15px;line-height:20px;font-weight:700;color:${C.ink}">${COPY.name}</div>
      <div style="color:#6B7080">${COPY.title}</div>
      <div style="${mono};font-size:12px;line-height:18px;padding-top:4px">
        <a href="${COPY.url}" style="color:${C.ink};text-decoration:none">${COPY.domain}</a>
        <span style="color:${C.grey}">&nbsp;/&nbsp;</span>
        <a href="mailto:${COPY.email}" style="color:${C.ink};text-decoration:none">${COPY.email}</a>
      </div>
    </td>
  </tr>
</table>
`;
}
