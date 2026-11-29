// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3f1b3ac8d684.js');self.addEventListener('install',()=>self.skipWaiting());