// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onLineEnd#4
// range: 93910..94739

key:"onLineEnd",value:function(t,n,a,o){if(a.isHidden)return a.after_space=0,void(a.before_space=0);var i=n.dataStatus,r=i.final.getPapx(i.pos,d.b.Exclude),s=i.final.getPapx(i.pos);if(!r||!s||r.pos!==s.pos){var l=0;if(i.pos>0){var p=i.makeGlyphAt(i.pos-1);p&&(l=p.charCode,p.free())}if(!(z.n===l&&z.l===l||(r.prop.contextual_spacing&&e._isObjectValueEqual(s.prop.basestyle,r.prop.basestyle)&&(o.paraSpace.afterSpace>0&&k("[typo] zeroAfterSpacing: "+i.pos+", contextual spacing"),o.paraSpace.afterSpace=0,o.paraSpace.isAutoAfterSpace=!1),r.prop.hasAutoNum()&&s.prop.hasAutoNum()&&r.prop.list_id===s.prop.list_id&&r.prop.para_margin_after_auto))){if(t.isInTable&&a.range.end==n.bodyRange.pos+n.bodyRange.len){var u=n.isMergeParaSpacing;if(!a.auto_num&&u&&r.prop.para_margin_after_auto)return}a.after_space=o.paraSpace.afterSpace}}}
