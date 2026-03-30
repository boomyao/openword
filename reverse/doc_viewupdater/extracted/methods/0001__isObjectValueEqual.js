// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _isObjectValueEqual#1
// range: 96568..96953

key:"_isObjectValueEqual",value:function(t,n){if(t===n)return!0;if(!t&&!n)return!0;if(t&&n){var a=Object.getOwnPropertyNames(t),o=Object.getOwnPropertyNames(n);if(a.length!==o.length)return!1;for(var i=0;i<a.length;i++){var r=a[i];if("[object Object]"===Object.prototype.toString.call(t[r])){if(!e._isObjectValueEqual(t[r],n[r]))return!1}else if(t[r]!==n[r])return!1}return!0}return!1}
