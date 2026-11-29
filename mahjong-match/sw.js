// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3678de43828d.js');self.addEventListener('install',()=>self.skipWaiting());