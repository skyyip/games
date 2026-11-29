// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-71a4429739cd.js');self.addEventListener('install',()=>self.skipWaiting());