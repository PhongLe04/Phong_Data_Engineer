// Small progressive enhancements for the CV page (no dependencies).
(function () {
  // 1) "Download PDF": open the print dialog with an ATS-friendly default file name.
  var pdfName = "LeDinhPhong_Junior_Data_Engineer_CV";
  var original = document.title;
  window.addEventListener("beforeprint", function () { document.title = pdfName; });
  window.addEventListener("afterprint", function () { document.title = original; });
  var btn = document.getElementById("print-btn");
  if (btn) btn.addEventListener("click", function () { window.print(); });

  // 2) Optional photo: remove the <img> if avatar.jpg is missing.
  var img = document.querySelector("img.avatar");
  if (img) {
    var drop = function () { if (img.parentNode) img.parentNode.removeChild(img); };
    if (img.complete && img.naturalWidth === 0) drop();
    else img.addEventListener("error", drop);
  }
})();
