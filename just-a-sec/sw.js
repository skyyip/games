// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8711b87e017e.js');self.addEventListener('install',()=>self.skipWaiting());