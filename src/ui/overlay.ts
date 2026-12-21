/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1116, 1117 */
import { $ } from '../core/dom';

function ov(h,wide){$('#md').className='modal'+(wide?' wide':'');$('#md').innerHTML=h;$('#ov').classList.add('on');const f=$('#md').querySelector('button');if(f)f.focus({preventScroll:true})}
function closeOv(){$('#ov').classList.remove('on')}

export { ov, closeOv };
