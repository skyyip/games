// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-77c35aeb366f.js');self.addEventListener('install',()=>self.skipWaiting());