/* Telc ekranı açıldı bilgisini kabuğa iletir */
window.addEventListener("message",function(e){if(e.data&&e.data.type==="dt-telc-open"){setTimeout(function(){try{parent.postMessage({type:"dt-telc-ack"},"*")}catch(x){}},160)}});
