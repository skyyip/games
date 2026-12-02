// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-48d142690588.js');self.addEventListener('install',()=>self.skipWaiting());