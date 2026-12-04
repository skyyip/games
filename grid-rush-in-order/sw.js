// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-49df08bdc12c.js');self.addEventListener('install',()=>self.skipWaiting());