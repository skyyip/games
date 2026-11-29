// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1ce453fa5673.js');self.addEventListener('install',()=>self.skipWaiting());