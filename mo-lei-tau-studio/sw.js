// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7532bca919ef.js');self.addEventListener('install',()=>self.skipWaiting());