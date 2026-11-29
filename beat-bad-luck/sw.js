// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-875ce2e3962a.js');self.addEventListener('install',()=>self.skipWaiting());