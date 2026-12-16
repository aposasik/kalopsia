import { Injectable } from "@angular/core";
import { Camera, CameraDirection } from "@capacitor/camera";

/**
 * Από πού έρχεται μια νέα φωτογραφία.
 */
export enum PhotoOrigins {
  CAMERA = "camera",
  GALLERY = "gallery",
}

/**
 * Ποια κάμερα: μπροστινή για τη selfie του πελάτη, πίσω για τις φωτογραφίες του κομμωτή.
 */
export enum CameraFacings {
  FRONT = "front",
  BACK = "back",
}

/**
 * Από πού έρχεται μια φωτογραφία. Η σελίδα ζητά από εδώ και δεν ξέρει τίποτα για κάμερες.
 */
export abstract class PhotoSource {
  /**
   * Ανοίγει την κάμερα.
   * @param facing Ποια κάμερα (αν δεν δοθεί: η μπροστινή)
   * @returns Η φωτογραφία, ή null αν ο χρήστης το ακύρωσε
   */
  public abstract take(facing?: CameraFacings): Promise<Blob | null>;

  /**
   * Ανοίγει τις φωτογραφίες της συσκευής.
   * @returns Η φωτογραφία, ή null αν ο χρήστης το ακύρωσε
   */
  public abstract choose(): Promise<Blob | null>;
}

/**
 * Οι φωτογραφίες μέσω του plugin Camera του Capacitor.
 */
@Injectable()
export class CapacitorPhotoSource extends PhotoSource {
  /**
   * Βγάζει φωτογραφία με την κάμερα που ζητήθηκε.
   */
  public async take(facing: CameraFacings = CameraFacings.FRONT): Promise<Blob | null> {
    try {
      const photo = await Camera.takePhoto({
        cameraDirection: facing === CameraFacings.BACK ? CameraDirection.Rear : CameraDirection.Front,
        webUseInput: true,
      });
      return toBlob(photo.webPath);
    }
    catch {
      // Το plugin πετάει σφάλμα όταν ο χρήστης πατήσει «άκυρο»
      return null;
    }
  }

  /**
   * Διαλέγει φωτογραφία από τη συλλογή.
   */
  public async choose(): Promise<Blob | null> {
    try {
      const { results } = await Camera.chooseFromGallery({ webUseInput: true });
      return toBlob(results[0]?.webPath);
    }
    catch {
      return null;
    }
  }
}

/**
 * Διαβάζει τη φωτογραφία. Το webPath είναι διεύθυνση που διαβάζεται με fetch, και στο κινητό και στον browser.
 */
async function toBlob(webPath: string | undefined): Promise<Blob | null> {
  return webPath ? (await fetch(webPath)).blob() : null;
}
