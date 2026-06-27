import { SignatureBlock, BlockStyle } from "./types";

function styleToString(style: BlockStyle, isContainer = false): string {
  const rules: string[] = [];
  
  // If it's a structural container (table/td/tr), crush font-size to 0 to avoid Outlook ghost gaps
  if (isContainer) {
    rules.push("font-size:0");
  } else if (style.fontSize) {
    rules.push(`font-size:${style.fontSize}px`);
  }

  if (style.fontFamily) rules.push(`font-family:${style.fontFamily}`);
  if (style.color) rules.push(`color:${style.color}`);
  if (style.lineHeight) rules.push(`line-height:${style.lineHeight}px`);
  if (style.paddingTop) rules.push(`padding-top:${style.paddingTop}px`);
  if (style.paddingBottom) rules.push(`padding-bottom:${style.paddingBottom}px`);
  if (style.paddingLeft) rules.push(`padding-left:${style.paddingLeft}px`);
  if (style.paddingRight) rules.push(`padding-right:${style.paddingRight}px`);
  if (style.backgroundColor) rules.push(`background-color:${style.backgroundColor}`);
  if (style.textAlign) rules.push(`text-align:${style.textAlign}`);
  if (style.fontWeight) rules.push(`font-weight:${style.fontWeight}`);
  if (style.width) rules.push(typeof style.width === "number" ? `width:${style.width}px` : `width:${style.width}`);
  
  return rules.join(";");
}

function renderBlock(block: SignatureBlock): string {
  const styleString = styleToString(block.style);
  const containerStyle = styleToString(block.style, true); // font-size:0

  let html = "";

  switch (block.type) {
    case "text":
      // For text, we restore the font size from the block style on the inner span
      html = `
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;${containerStyle}">
          <tr style="font-size:0;">
            <td align="${block.style.textAlign || 'left'}" style="vertical-align:top;${containerStyle}">
              <span style="${styleString}">${block.content}</span>
            </td>
          </tr>
        </table>
      `;
      break;
      
    case "image":
      // Images need explicit width/height in both CSS and HTML attributes for Outlook
      const width = block.style.width || "100";
      html = `
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;${containerStyle}">
          <tr style="font-size:0;">
            <td align="${block.style.textAlign || 'left'}" style="vertical-align:top;${containerStyle}">
              <img src="${block.content}" alt="Image" width="${width}" border="0" style="display:block;outline:none;border:none;width:${width}px;max-width:${width}px;font-size:0;${styleString}" />
            </td>
          </tr>
        </table>
      `;
      break;
      
    case "divider":
      html = `
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;${containerStyle}">
          <tr style="font-size:0;">
            <td style="border-bottom:1px solid ${block.style.color || "#ccc"};${containerStyle}"></td>
          </tr>
        </table>
      `;
      break;
      
    case "social":
      const socialIcons: Record<string, { base64: string, name: string }> = {
        linkedin: { name: "LinkedIn", base64: "iVBORw0KGgoAAAANSUhEUgAAACMAAAAjCAYAAAAe2bNZAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAGiSURBVFhH7ZZNKERRFMf/PhYSNQuLSSnJQiIWSrPwFYW9mqwoC0kWdkokG1upyYYMa2ufZSY2lAUlGyliYSFN+WgKjTmd85rX886k5r566v3qNefcM4tf79xz3y1CNJOBTyiWX18QyGgEMhp5ZVprgdUxftrqZNFD1NEmkZMFoKKM869voCObn95w7gXqmxnvzYkQpSXASKckHvE/9sx6gltjQfHmsSQekfdz0N0ITPZzHNsHktcce4Wvvk2qTDgENFRLIlzcA6l3jmnaQuUcE6mPbP2O44EWrtOmv3oAzm+Bxxeu5UOVGe0CNiYkEXoWc61KzHMbLWh9eAU4nAWaamTRxvYZ1+370ImxaaqqZEE3EWKoHdidkUTBmAxJONvqpK9ZlyWMnzN0Qi/vAHuX7i2JRiRwwajM2hEQmQOmt4DBJWAqLgUb9WEJXDAqEzuQQIgnf78dmlINozLWaFukP/820hbGZJ5fJSgAYzJvaQkKwGibCiWQ0QhkNFSZpxR/ie0PXRMs6Eyx17SLOq3b/+c8i+z46nIV7BmNQEbDRzLAD8dbem0u0eHzAAAAAElFTkSuQmCC" },
        twitter: { name: "Twitter", base64: "iVBORw0KGgoAAAANSUhEUgAAACMAAAAjCAYAAAAe2bNZAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAALJSURBVFhH7ZZLaJNBEMcnb5M22tCmLbE1lOCjUK1CEcEXCh58UAQvIhRUVKR49CAq9SQI2pt4qS+wB4sgIqUg4qH1LSiFCqJSsKVqMKV5tU3SvNzZjMSa3c2XNpYc8oOQ3dmPb//f7Mzs6MY9Z9NQIujpvyQoi5FRFiOjpMQUN7UNerAf2w6WzR4wramHxNgkzA2PQfjWEKRCEf6IzmIEU/NKbv8XqZiqcwfYSwYh6QuTRY3RXQM11zvYRi6yZEl6g/xdpnUusO5uhskz9yD2dpRWswiPCdVXHtkCzt7TYHDayaqAeaS6+7BQCGKoXwFVF9qh4lAbhO++gHQsAcYGB61mEYoxr28Enc0CJk8t1N7vBPNGN62Ise3dkPcZBL1sP7oNbPtbITHhJ2sWoZikN0CjjPvr+jr5saHHRJhbV9FIDXp55tEHCFx+TJb5CMWg6nnKMTBP7ATX6y5wXDrIPNdACxkwWLWAsSMTgkgDuLJjK99YBr44/sXLM8bS1iSNl7/B5737ummWi9Az+KUpdr7hm4NkyQWDctmOtVy0FiFIyj9DIzHSbKpmaYo1o5igF1UIxcRHfZn6wmKlmMTef6ORGOFu6dmYMtAWSnToM43ESD99tn8Y/F0PWaSmyLI4oi+/5q3mynPAmuA7eVt4jxTKdO8rGslRisEi5ew5rqm6qoh/+gGRpx9pJkcpBqM/1CNPb02wY546/4AmapRikOC1Af770wIUSuDqAMyNTNBMjeZ+Ru+o4EXOcbGdj7UQvvO8oKzM6xkOqzfWPS38svxfQpBcz7CNLZvcvNybVteBkbUR5pZGYf8hgl+GV/p5aSgU4TFhFtlP7eLNkH65laxq8N6Z7nsHoRvPeNFcCMqYQSEoyNjk5H0NNlvoMcyQxM8gJL9PsavjF0SejED0DWsjF1kgNQfwUqAtgJeIshgZZTEySkgMwG9nofaQc6p9RgAAAABJRU5ErkJggg==" },
        instagram: { name: "Instagram", base64: "iVBORw0KGgoAAAANSUhEUgAAACMAAAAjCAYAAAAe2bNZAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAQfSURBVFhH7ZdrSBRRFMdPWSlipbmYZQmZRfYkFymjMjOzItFCsqzEUEKCpEIq8oMWCQpSUCQaRmIQJGY+MrGIWMSypCREMgzp/ZDMRyL2sJr/2Zlt3LmzOxZUH/rBcu/emb3zn/O6Z0elzD36nf4RRsvjP8F/MXoYihlX93EUsGgaTZnhTR5e7uQ91VO+ok/X6x4a+DhInc+66cmD5zx3hkMx7uPdKCYtnFbFm2m0y+8ZselaK13KraPe9/3yihZdMYHB/rQ7bzN5TZ4grxB9+fSV+qTNut/10dDQN3lVi4skHL+DFWFVBVinOKOKmm+2ySvDEYqBRbIqU3nDb9JDawrrqaHiIXW96pHvMM5Ekwcti11E0XvCaKzrGPo08JkyYwuEewltD9coQnJ3FlPVGcsvCQFwS21RA2XHF7EQWCohY518dTgaMbgZMQJgkY6HL3n+K0TtCqU8ywHavD+CXrV3UvnJm7y+MGw2+c3y4bkajRhkjRKscI0zcK+3nye7wJ7IpFB2E0ThJesvN3PcgfnLZ/KoRrMD0hfgR45csyJuMa3cYia/QB8WApfi7e9ebaEbJXf5e2N1C0UmLqF7UibBRQAp7zvDRJ4+PxNDQSMGGQCQNSIQ3InHNpJ57Vx5xQosNH2OL3+CI4Po3OEKKsu7QdX5FpsQgBiCGPcJbvLKTzRuUgoa0leEWsjjpqdUkllNeUkl0sOv2FIWrk49GccC1UKcIcwmIKojcI0ipOL0LRZRX9bMouCS/LRSOp9RyddhoY2pK3huFF0xIhAjAA+vKajnuT23paDHB4RvC+HRKIbFwOQIVoAgdUSjfB3xp67gzjAsxqRK3zcdXTzq0fn8gzwj8vGfJM+cY1gMAhrpCkx+E3nUQ20NvUQQYVgM6g7qCEDqOsIsX+cWQmUlZ4wogJtqW3lcHDGHlkYv4Lk9QaEBtHq7NXDv1z3i0SgjElN3/o7trErO2US7smP44TgO0HLEH4qifYUJHOxwD4reSNCI6X5r9bFJ0M0hZlBZX7S95e9oDQ4U7aCc62l06EISrZFKvyLkbHq5oe5OjUZMf+8Aj8qxYA9i4PiWIq4z/d3WexXwcBTBrJgCbjVFeHha9x0UVGZNc4XjfW/+Vp6nh51w2CYCZA7SF9ZwFqyw2qnGg3yCo51An6NGYxn1G4VsmCfP9IEIVGQjWWOOCrK1oe0PXvCoRiMGpkbzDGL3ho+oaDkCfU3CkfU8RxKI3CjMJnTxEIW3yChN4UAVNU9GgGtg4ayKVI5DJEFJ5lX56nB0/x2gliTnxNrMys2W1Bg5iyE1CFYcI8oeEHIxu5Ysl+7zd3sc/m9C/UDzjKD+XeAaWESp4iIcilFA84yeFa2iqEPTA+nbIwU4glUv1dUYEvOnEAbw3+K/GDFEPwD63bUQBbq7SAAAAABJRU5ErkJggg==" },
        facebook: { name: "Facebook", base64: "iVBORw0KGgoAAAANSUhEUgAAACMAAAAjCAYAAAAe2bNZAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAGOSURBVFhH7ZZNSwJRFIZfc9S+LAsii0qFhCCiiGjlQtr1L2rXsn5Di3AX9AfatW0ZbdpEtCh3UYHgEGZRFJmKo5k2Mx64GXOthivO4j4weN67ephz5lxdODuuwyF00a8jkDI8HCXTtgEOeryIDw5jvtePoNdLp0CmrOGymMfh6xOdMITLKC4XNkYnsD05jYCi0Gkz+89ZrKeuKDGEt2kvMmM+PJFWCJWJ+QPmW7GLUJmdUJQqewidmfzyCvrdbkoNtFoNiayKi8I7Cp9V8+zxo4KbUtGsvyNMJuzrQXoxRomxpd5i9+GOUmuEtSns66aqGeON/JW2L71MpUzV77Rd5j84Ssb2AB9E5/Q176MEBNwKFvr8lBjn+Ry0eo1Sg8R9GkdvL5QYtmWML8f4guywep20lOlIm1JaiapmOiKjlh0ik6loqNatJ8P2zGyOTek3s4cSENKX3trIOCWGsX1zdA0YqHqLjL8QVgi7DuIDQziZXaLEiCRPuW35iVx6PKQMDynDQ8rwkDI8pIw1wBc9knZnuCpLFQAAAABJRU5ErkJggg==" }
      };
      
      const enabledLinks = (block.socialLinks || []).filter(l => l.enabled);
      
      if (enabledLinks.length === 0) {
        html = "";
        break;
      }
      
      html = `
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-size:0;line-height:normal;${containerStyle}">
          <tr style="font-size:0;">
            ${enabledLinks.map((link) => {
              const iconData = socialIcons[link.network];
              if (!iconData) return "";
              
              return `
              <td align="left" style="padding:0 9px 0 0;vertical-align:top;${containerStyle}">
                <a href="${link.url}" target="_blank" style="text-decoration:none;">
                  <img src="data:image/png;base64,${iconData.base64}" width="35" height="35" border="0" title="${iconData.name}" alt="${iconData.name}" style="width:35px;min-width:35px;max-width:35px;height:35px;min-height:35px;max-height:35px;font-size:12px;" />
                </a>
              </td>
              `;
            }).join("")}
          </tr>
        </table>
      `;
      break;
      
    case "row":
      const layout = block.style.layout || "50-50";
      const [leftWidth, rightWidth] = layout.split("-").map(Number);
      
      html = `
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;${containerStyle}">
          <tr style="font-size:0;">
            ${block.children
              .map(
                (child, index) => `
                <td valign="top" width="${index === 0 ? leftWidth : rightWidth}%" style="${containerStyle}">
                  ${renderBlock(child)}
                </td>
              `
              )
              .join("")}
          </tr>
        </table>
      `;
      break;
      
    case "group":
      html = `
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;white-space:nowrap;${containerStyle}">
          <tr style="font-size:0;">
            ${block.children
              .map(
                (child) => `
                <td valign="middle" style="padding-right: 4px;${containerStyle}">
                  ${renderBlock(child)}
                </td>
              `
              )
              .join("")}
          </tr>
        </table>
      `;
      break;

    case "column":
      html = `
        <div style="${containerStyle}">
          ${block.children.map(renderBlock).join("")}
        </div>
      `;
      break;
      
    default:
      html = "";
      break;
  }

  if (block.style.hideIfEmpty) {
    return `<!-- IF ${block.style.hideIfEmpty} -->\n${html}\n<!-- ENDIF -->`;
  }

  return html;
}

export function generateHtmlFromBlocks(blocks: SignatureBlock[]): string {
  const innerHtml = blocks.map(renderBlock).join("");
  
  // Wrap everything in the Microsoft Outlook Global Reset Wrapper
  const html = `
    <div dir="ltr" style="mso-line-height-rule:exactly;-webkit-text-size-adjust:100%;font-size:1px;direction:ltr;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-size:0;">
        <tr style="font-size:0;">
          <td valign="top" style="font-size:0;">
            ${innerHtml}
          </td>
        </tr>
      </table>
    </div>
  `;
  
  // Strip spaces between tags to prevent layout issues
  return html.replace(/>\s+</g, "><").trim();
}
