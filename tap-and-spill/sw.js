// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5ace9bb588e8.js');self.addEventListener('install',()=>self.skipWaiting());