// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-54e3fbc1f141.js');self.addEventListener('install',()=>self.skipWaiting());