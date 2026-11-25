// comments-module.js - Disabled / Removed per user request
(function () {
  'use strict';
  window.initArcticComments = function (containerId, customArticleId) {
    const container = document.getElementById(containerId);
    if (container) {
      container.innerHTML = '';
      container.style.display = 'none';
    }
  };
})();
