// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-166755eb7fdf.js');self.addEventListener('install',()=>self.skipWaiting());