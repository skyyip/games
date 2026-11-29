// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-34ca16ed5f4f.js');self.addEventListener('install',()=>self.skipWaiting());