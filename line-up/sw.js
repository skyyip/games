// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1deec6bbfca0.js');self.addEventListener('install',()=>self.skipWaiting());