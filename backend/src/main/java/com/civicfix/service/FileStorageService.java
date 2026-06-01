package com.civicfix.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class FileStorageService {
    @Value("${civicfix.upload.path}")
    private String uploadDir;

    public String storeFile(MultipartFile file, String subDir) {
        try {
            Path directory = Paths.get(uploadDir + File.separator + subDir);
            if (!Files.exists(directory)) {
                Files.createDirectories(directory);
            }

            String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
            Path targetPath = directory.resolve(fileName);
            Files.copy(file.getInputStream(), targetPath);

            return subDir + "/" + fileName;
        } catch (IOException e) {
            throw new RuntimeException("Could not store file", e);
        }
    }
}
