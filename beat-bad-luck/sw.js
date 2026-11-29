// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-be35c27bd7ae.js');self.addEventListener('install',()=>self.skipWaiting());