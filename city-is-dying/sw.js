// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0e1b67d4dd6f.js');self.addEventListener('install',()=>self.skipWaiting());