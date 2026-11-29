// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-46d08ba0fab9.js');self.addEventListener('install',()=>self.skipWaiting());